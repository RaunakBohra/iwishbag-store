import { Amplify } from 'aws-amplify';
import outputs from '@/amplifyconfiguration.json';

Amplify.configure(outputs);

export default Amplify;