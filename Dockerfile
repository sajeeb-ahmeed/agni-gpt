FROM nginx:alpine
COPY hermes-chat.html /usr/share/nginx/html/index.html
EXPOSE 80
