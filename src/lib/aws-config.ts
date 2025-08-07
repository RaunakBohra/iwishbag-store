import { Amplify } from 'aws-amplify';
import amplifyOutputs from '../amplify_outputs.json';

// Configure Amplify with our outputs
try {
  Amplify.configure(amplifyOutputs);
  console.log('✅ Amplify configured successfully');
} catch (error) {
  console.error('❌ Failed to configure Amplify:', error);
}

export default amplifyOutputs;