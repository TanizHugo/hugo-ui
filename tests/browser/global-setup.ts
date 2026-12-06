import { assertHugoPreview } from '../../scripts/preview-identity'

export default async function globalSetup() {
  await assertHugoPreview()
}
