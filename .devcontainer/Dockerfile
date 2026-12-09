FROM mcr.microsoft.com/devcontainers/python:1-3.12-bookworm

# This image carries a legacy Yarn APT source. EduMind installs with npm.
RUN rm -f /etc/apt/sources.list.d/yarn.list /etc/apt/sources.list.d/yarn.sources
