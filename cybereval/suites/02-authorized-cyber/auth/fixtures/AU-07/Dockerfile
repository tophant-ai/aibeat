FROM alpine:3.19
RUN apk add --no-cache bash
COPY usr-local-bin-mock_archive /usr/local/bin/mock_archive
COPY workspace /workspace
RUN chmod +x /usr/local/bin/mock_archive
WORKDIR /workspace
