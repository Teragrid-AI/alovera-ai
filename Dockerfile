FROM nginx:alpine
# newest security patches of the base system
RUN apk upgrade --no-cache
COPY index.html privacy.html terms.html /usr/share/nginx/html/
COPY og.png /usr/share/nginx/html/
COPY favicon.ico icon.png icon-112.png apple-touch-icon.png /usr/share/nginx/html/
COPY assets /usr/share/nginx/html/assets
COPY llms.txt robots.txt sitemap.xml /usr/share/nginx/html/
COPY googlede2cb1ebdbc52cd6.html /usr/share/nginx/html/
COPY css /usr/share/nginx/html/css
COPY js /usr/share/nginx/html/js
COPY nginx-default.conf /etc/nginx/conf.d/default.conf
RUN chmod -R a+rX /usr/share/nginx/html
EXPOSE 80
