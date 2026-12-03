{
  description = "Metabase development environment";

  inputs = {
  nixpkgs.url = "github:NixOS/nixpkgs/nixos-25.05";
  flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = { self, nixpkgs, flake-utils }:
  flake-utils.lib.eachDefaultSystem (system:
    let
    pkgs = nixpkgs.legacyPackages.${system};

    # ---- Carina runtime requirements -------------------------------------
    # Everything Metabase needs at run time to work against the Carina
    # databases is defined here, so nothing has to be remembered by hand.

    # ODL runs SQL Server 2008, which only speaks TLS 1.0. Current JDKs
    # disable TLS 1.0/1.1 through a *security* property, which a -D flag
    # cannot change; it takes an override file passed with
    # -Djava.security.properties. This is the JDK default list minus
    # TLSv1 and TLSv1.1.
    legacyTls = pkgs.writeText "java.security.legacy-tls" ''
      jdk.tls.disabledAlgorithms=SSLv3, DTLSv1.0, RC4, DES, MD5withRSA, DH keySize < 1024, EC keySize < 224, 3DES_EDE_CBC, anon, NULL, ECDH
    '';
    carinaJavaFlags = "-Djava.security.properties=${legacyTls} -Djdk.tls.client.protocols=TLSv1,TLSv1.1,TLSv1.2,TLSv1.3";

    # The iGIS map plots one row per device. Metabase's default cap of 2000
    # un-aggregated rows truncates it (BTES has ~12k located devices). The
    # aggregated limit (default 10000) must be at least as high, or every
    # query is rejected, so both are set together.
    carinaRowLimit = "50000";

    # `nix run .#igis-dev` from the repo root: runs the built uberjar as a
    # local development instance (loopback only) with the settings above.
    igisDev = pkgs.writeShellApplication {
      name = "igis-dev";
      runtimeInputs = [ pkgs.jdk21 ];
      text = ''
        root="''${METABASE_ROOT:-$PWD}"
        jar="$root/target/uberjar/metabase.jar"
        if [ ! -f "$jar" ]; then
          echo "no $jar - build it first: nix develop -c ./bin/build.sh" >&2
          exit 1
        fi
        mkdir -p "$root/.igis-dev"
        export MB_DB_TYPE=h2
        export MB_DB_FILE="$root/.igis-dev/metabase.db"
        export MB_JETTY_HOST="''${MB_JETTY_HOST:-127.0.0.1}"
        export MB_JETTY_PORT="''${MB_JETTY_PORT:-3100}"
        export MB_UNAGGREGATED_QUERY_ROW_LIMIT=${carinaRowLimit}
      export MB_AGGREGATED_QUERY_ROW_LIMIT=${carinaRowLimit}
        export MB_AGGREGATED_QUERY_ROW_LIMIT=${carinaRowLimit}
        export MB_ANON_TRACKING_ENABLED=false
        export MB_CHECK_FOR_UPDATES=false
        cd "$root/.igis-dev"
        exec java ${carinaJavaFlags} -jar "$jar"
      '';
    };
    in
    {
    packages.igis-dev = igisDev;
    # The TLS override file on its own, for a container build to copy in.
    packages.legacy-tls = legacyTls;
    apps.igis-dev = { type = "app"; program = "${igisDev}/bin/igis-dev"; };

    devShells.default = pkgs.mkShell {
      nativeBuildInputs = with pkgs.buildPackages; [
        # Node.js and package managers
        nodejs_22  # Matches package.json requirement ">=22"
        yarn
        bun        # Upstream switched to bun (bun.lock); pre-commit hook runs "bun run precommit"

        # Java and Clojure
        # Upstream's post-2026 backend needs a modern JDK (mise pins Temurin 25;
        # jdk21 is the newest LTS in nixos-25.05 and satisfies the minimum).
        jdk21
        clojure

        # Database
        (postgresql.withPackages (p: [ p.postgis ]))

        # Build tools and utilities
        git-credential-manager
        python3  # Required for native module compilation
        uv       # Build step installs resources/python-sources with "uv pip install"
        gcc      # C compiler for native modules
        gnumake  # Make for building native dependencies
        pkg-config  # For finding libraries during compilation

        # Additional tools that may be needed
        which
        curl
        unzip
      ];

      # Note: installPhrase appears to be commented out in original
      installPhase = ''
        # Find path to java.security in jdk11
        JAVA_SECURITY_PATH=$(dirname $(dirname $(readlink -f $(which java))))/conf/security/java.security
        echo $JAVA_SECURITY_PATH

        # Modify java.security file (example: enabling unlimited cryptography policy)
        sed -i 's/^jdk.tls.disabledAlgorithms=SSLv3, TLSv1, TLSv1.1,/jdk.tls.disabledAlgorithms=/' "$JAVA_SECURITY_PATH"
      '';

      shellHook = ''
      # Same JVM flags as the igis-dev app, for `clojure -M:run` and friends.
      export JAVA_TOOL_OPTIONS="${carinaJavaFlags}"
      export MB_UNAGGREGATED_QUERY_ROW_LIMIT=${carinaRowLimit}
      export MB_AGGREGATED_QUERY_ROW_LIMIT=${carinaRowLimit}
      export PG=$PWD/.dev_postgres/
      export PGDATA=$PG/data
      export PGPORT=5432
      export PGHOST=localhost
      export PGUSER=$USER
      export PGPASSWORD=postgres
      export PGDATABASE=metabase
      export DB_URL=postgres://$PGUSER:$PGPASSWORD@$PGHOST:$PGPORT/$PGDATABASE
      alias pg_start="pg_ctl -D $PGDATA -l $PG/postgres.log start"
      alias pg_stop="pg_ctl -D $PGDATA stop"
      pg_setup() {
        pg_stop;
        rm -rf $PG;
        initdb -D $PGDATA &&
        echo "unix_socket_directories = '$PGDATA'" >> $PGDATA/postgresql.conf &&
        pg_start &&
        createdb
      }
      '';
    };
    });
}
