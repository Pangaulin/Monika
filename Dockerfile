FROM node:22-bookworm-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        ffmpeg \
        ca-certificates \
        fontconfig \
        fonts-liberation \
        build-essential \
        python3 \
        make \
        g++ \
        libcairo2-dev \
        libjpeg-dev \
        libgif-dev \
        librsvg2-dev \
        libpango1.0-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

RUN chmod +x start.sh

ENV NODE_ENV=production

CMD ["bash", "start.sh"]