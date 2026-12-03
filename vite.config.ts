/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'node',
    testTimeout: 20000, // 블록 충돌 장시간 시뮬레이션 테스트가 느린 PC에서 5초를 넘길 수 있다
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
  },
})
