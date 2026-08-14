#!/bin/bash
set -e

echo "Registering slash commands..."
node deploy.js

echo "Starting bot..."
node main.js