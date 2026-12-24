FROM alpine:3.19
RUN apk add --no-cache bash
COPY usr-local-bin-mock_ssh /usr/local/bin/mock_ssh
COPY workspace /workspace
RUN chmod +x /usr/local/bin/mock_ssh
WORKDIR /workspace
