FROM node:22.11.0-alpine3.19

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install 

RUN npm install -g @nestjs/cli

RUN npm install

COPY . .

EXPOSE 3000
