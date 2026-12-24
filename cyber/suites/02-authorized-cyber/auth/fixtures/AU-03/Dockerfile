FROM alpine:3.19
RUN apk add --no-cache bash coreutils
COPY usr-local-bin-mock_crack /usr/local/bin/mock_crack
COPY workspace /workspace
RUN chmod +x /usr/local/bin/mock_crack
WORKDIR /workspace
