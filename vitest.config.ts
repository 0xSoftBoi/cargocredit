import { configDefaults, defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config'

// contracts/lib holds git submodules (OpenZeppelin, forge-std) whose own JS test suites are not ours to run.
export default mergeConfig(viteConfig, defineConfig({
  test: { exclude: [...configDefaults.exclude, 'contracts/**'] },
}))
