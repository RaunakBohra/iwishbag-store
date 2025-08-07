#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { IwishBagBackendStack } from './backend-stack';

const app = new cdk.App();

new IwishBagBackendStack(app, 'IwishBagBackendStack', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT || '597088020156',
    region: process.env.CDK_DEFAULT_REGION || 'ap-southeast-1',
  },
  description: 'iwishBag e-commerce platform backend infrastructure',
  tags: {
    Project: 'iwishBag',
    Environment: 'development',
    Owner: 'raunakbohra',
  },
});