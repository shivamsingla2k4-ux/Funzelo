import next from 'eslint-config-next/core-web-vitals';

const config = [
  {
    ignores: [
      '**/node_modules/**',
      '**/.next/**',
      '**/out/**',
      '**/build/**',
      '**/dist/**',
      'next-env.d.ts',
      'public/**',
    ],
  },
  ...next,
];

export default config;
