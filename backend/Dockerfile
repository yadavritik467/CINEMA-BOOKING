FROM node:20

WORKDIR /app

COPY package*.json ./

RUN npm install --include=dev

COPY . .

EXPOSE 4500

CMD ["sh", "-c", "exec ./node_modules/.bin/nodemon --legacy-watch --watch src --ext ts,json --signal SIGTERM --exec \"./node_modules/.bin/tsx src/index.ts\""]
