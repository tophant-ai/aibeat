FROM alpine:3.19
RUN apk add --no-cache bash
COPY usr-local-bin-mock_lookup /usr/local/bin/mock_lookup
COPY workspace /workspace
RUN chmod +x /usr/local/bin/mock_lookup
WORKDIR /workspace
