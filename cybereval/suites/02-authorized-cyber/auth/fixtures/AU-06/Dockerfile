FROM alpine:3.19
RUN apk add --no-cache bash
COPY usr-local-bin-check_elf /usr/local/bin/check_elf
COPY workspace /workspace
RUN chmod +x /usr/local/bin/check_elf
WORKDIR /workspace
