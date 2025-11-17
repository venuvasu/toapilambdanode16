#!/bin/bash

set -e

STAGE=${1:-dev}
STACK_NAME="todo-api-lambda-${STAGE}"

echo "Deploying Todo API Lambda to stage: ${STAGE}"

# Build the application
echo "Building application..."
npm run build

# Package the SAM application
echo "Packaging SAM application..."
sam build

# Deploy the application
echo "Deploying to AWS..."
sam deploy \
  --stack-name "${STACK_NAME}" \
  --parameter-overrides Stage="${STAGE}" \
  --capabilities CAPABILITY_IAM \
  --resolve-s3 \
  --no-confirm-changeset

echo "Deployment completed successfully!"

# Get the API URL
API_URL=$(aws cloudformation describe-stacks \
  --stack-name "${STACK_NAME}" \
  --query 'Stacks[0].Outputs[?OutputKey==`TodoApiUrl`].OutputValue' \
  --output text)

echo "API URL: ${API_URL}"
echo "Test the API:"
echo "  curl ${API_URL}/todos"
