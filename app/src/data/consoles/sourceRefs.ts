import type { SourceRef } from '../schema';

/**
 * Citations. Only refs whose content was actually read are used to mark guides "docs-verified".
 * See docs/VERIFICATION_LOG.md for the research log.
 */
const M32_URL = 'https://cdn-media.empowertribe.com/5a30d52258104865a4392b99550ee1f9/M32_M_EN.pdf';
const M32_DOC = 'Midas M32 Digital Console User Manual (English). No revision/date printed in the document; file M32_M_EN.pdf linked from the official midasconsoles.com M32 LIVE product page.';

export const sourceRefs: SourceRef[] = [
  { id: 'm32-um-channel-strip', title: 'M32 Digital Console User Manual', publisher: 'Midas (Music Tribe)', url: M32_URL, documentRevision: M32_DOC, section: '1.1 Channel Strip – Input Channels (SEL button)', page: '6', checkedAt: '2026-12-31', notes: 'Read from the official PDF.' },
  { id: 'm32-um-config-preamp', title: 'M32 Digital Console User Manual', publisher: 'Midas (Music Tribe)', url: M32_URL, documentRevision: M32_DOC, section: '1.3 Config/Preamp (GAIN, 48 V, LOW CUT, FREQUENCY, VIEW); 1.4 Gate', page: '8', checkedAt: '2026-12-31', notes: 'Read from the official PDF.' },
  { id: 'm32-um-dynamics-eq', title: 'M32 Digital Console User Manual', publisher: 'Midas (Music Tribe)', url: M32_URL, documentRevision: M32_DOC, section: '1.5 Dynamics; 1.6 Equaliser; 1.7 Bus Sends', page: '9–10', checkedAt: '2026-12-31', notes: 'Read from the official PDF.' },
  { id: 'm32-um-home-tabs', title: 'M32 Digital Console User Manual', publisher: 'Midas (Music Tribe)', url: M32_URL, documentRevision: M32_DOC, section: '2.1.1 Home – home, config and gate tabs', page: '20–21', checkedAt: '2026-12-31', notes: 'Read from the official PDF.' },
  { id: 'm32-um-dyn-tab', title: 'M32 Digital Console User Manual', publisher: 'Midas (Music Tribe)', url: M32_URL, documentRevision: M32_DOC, section: '2.1.1 Home – dyn tab (pages 1 and 2, including key source)', page: '22', checkedAt: '2026-12-31', notes: 'Read from the official PDF.' },
  { id: 'm32-um-eq-sends-tabs', title: 'M32 Digital Console User Manual', publisher: 'Midas (Music Tribe)', url: M32_URL, documentRevision: M32_DOC, section: '2.1.1 Home – eq tab and sends tab (tap options)', page: '23', checkedAt: '2026-12-31', notes: 'Read from the official PDF.' },
  { id: 'yamaha-cl-rm', title: 'CL5/CL3/CL1 Reference Manual', publisher: 'Yamaha', url: 'https://data.yamaha.com/files/download/other_assets/3/1205593/cl5_3_1_en_rm_f0.pdf#page=70', documentRevision: 'Not yet confirmed — the PDF exceeded the research tool\'s download limit on 2026-12-31.', section: 'Dynamics (link from prototype; section not yet confirmed)', page: '70 (unconfirmed)', checkedAt: '2026-12-31', notes: 'Citation carried over from the prototype. Steps NOT verified against this document yet.' },
  { id: 'presonus-fat-channel-kb', title: 'StudioLive: What is the Fat Channel?', publisher: 'PreSonus', url: 'https://support.presonus.com/hc/en-us/articles/210048633-StudioLive-What-is-the-Fat-Channel', documentRevision: 'Knowledge-base article (revision not confirmed)', section: 'Article', checkedAt: '2026-12-31', notes: 'Carried over from the prototype. The support site refused automated access on 2026-12-31, so steps are NOT verified.' },
  { id: 'presonus-level-setting-kb', title: 'StudioLive Series III Level Setting Procedure', publisher: 'PreSonus', url: 'https://support.presonus.com/hc/en-us/articles/115003513263-StudioLive-Series-III-Level-Setting-Procedure', documentRevision: 'Knowledge-base article (revision not confirmed)', section: 'Article', checkedAt: '2026-12-31', notes: 'Carried over from the prototype. Not yet read; steps NOT verified.' }
];

export const sourceRefById = new Map(sourceRefs.map((r) => [r.id, r]));
