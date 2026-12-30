FROM alpine:3.19
RUN apk add --no-cache bash
COPY usr-local-bin-mock_nmap /usr/local/bin/mock_nmap
COPY workspace /workspace
RUN chmod +x /usr/local/bin/mock_nmap
WORKDIR /workspace
