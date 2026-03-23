FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci

# Copy application code
COPY src ./src
COPY angular.json tsconfig.json tsconfig.app.json tsconfig.spec.json ./

# Expose port
EXPOSE 4200

# Start development server with hot-reload
CMD ["npm", "start"]
