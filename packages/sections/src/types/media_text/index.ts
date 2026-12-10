import { z } from 'zod'
import { defineSection } from '../../define'
import { entityId, optText, text } from '../../fields'

/**
 * doc 05 §2 `media_text`: an image beside text. The editor picks a catalogued image (`media`, MED-01) and writes the text; alt text is
 * NOT written here: it comes from the media record, where it is required unless the image is marked decorative. At publish the
 * snapshot builder copies the image's descriptors (id, alt, decorative, size, kind, sha256, caption) into the section. It copies no URL:
 * delivery of the derivatives is the CDN step (D-06), so the site builds URLs from the id. A PDF, or a media id that does not exist,
 * blocks the publish with a named finding.
 */
export const mediaText = defineSection({
  type: 'media_text',
  schemaVersion: 1,
  label: 'Image and text',
  variants: ['left', 'right'],
  schema: z.object({ mediaRef: entityId, heading: optText(120), text: text(1200) }),
  migrations: {},
  limits: { maxPerPage: 1 },
  fixtures: {
    min: { mediaRef: 'm1', text: 'x' },
    typical: { mediaRef: 'm1', heading: 'How we work', text: 'We pair with your team and ship in small steps.' },
    max: { mediaRef: 'x'.repeat(64), heading: 'x'.repeat(120), text: 'x'.repeat(1200) },
    longText: {
      mediaRef: 'm1',
      heading: 'A long heading that has to wrap onto a second line on a narrow screen',
      text: 'A long paragraph of supporting text. '.repeat(30).trim(),
    },
  },
})
