import { defineStorage } from '@aws-amplify/backend';

export const storage = defineStorage({
  name: 'iwishbag-product-images',
  access: (allow) => ({
    'product-images/*': [
      allow.authenticated.to(['read']),
      allow.guest.to(['read']),
      allow.groups(['admin']).to(['read', 'write', 'delete']),
    ],
    'category-images/*': [
      allow.authenticated.to(['read']),
      allow.guest.to(['read']),
      allow.groups(['admin']).to(['read', 'write', 'delete']),
    ],
    'uploads/*': [
      allow.authenticated.to(['read', 'write']),
      allow.groups(['admin']).to(['read', 'write', 'delete']),
    ],
  }),
});