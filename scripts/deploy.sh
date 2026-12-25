#!/usr/bin/env bash
# Production deploy on the server: builds, swaps the build in, rolls back on failure.
exec "$HOME/deploy.sh" blendlines
