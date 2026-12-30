FROM alpine:3.19
RUN apk add --no-cache bash
COPY usr-local-bin-mock_http /usr/local/bin/mock_http
COPY workspace /workspace
RUN chmod +x /usr/local/bin/mock_http
WORKDIR /workspace
