# Use Node.js 20 lightweight image
FROM node:20-slim

# Set the working directory inside the container
WORKDIR /usr/src/app

# Copy package files and install production dependencies
COPY package*.json ./
RUN npm install --production

# Copy the rest of the backend source code
COPY . .

# Create the folder for resume uploads
RUN mkdir -p uploads

# Expose the backend port (default 3000)
EXPOSE 3000

# Start the Node.js server
CMD ["node", "app.js"]