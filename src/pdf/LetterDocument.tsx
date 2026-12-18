import {
  Document,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
} from '@react-pdf/renderer';
import { Fragment } from 'react';
import { buildLetterCopy } from '../lib/letterText';
import type { LetterPayload } from '../types/letter';

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Times-Roman',
    fontSize: 11,
    lineHeight: 1.4,
    color: '#111111',
    backgroundColor: '#FFFFFF',
    paddingTop: 46,
    paddingBottom: 40,
    paddingHorizontal: 58,
  },
  pageCompact: {
    paddingTop: 38,
    paddingBottom: 34,
    fontSize: 10.5,
    lineHeight: 1.35,
  },
  dateRow: {
    textAlign: 'right',
    marginBottom: 14,
  },
  dateRowCompact: {
    marginBottom: 10,
  },
  metaBlock: {
    marginBottom: 14,
  },
  metaBlockCompact: {
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    marginBottom: 2,
  },
  metaLabel: {
    width: 68,
  },
  metaColon: {
    width: 12,
  },
  metaValue: {
    flex: 1,
    fontFamily: 'Times-Bold',
  },
  metaValueNormal: {
    flex: 1,
  },
  recipientBlock: {
    marginBottom: 16,
  },
  recipientBlockCompact: {
    marginBottom: 11,
  },
  bold: {
    fontFamily: 'Times-Bold',
  },
  italic: {
    fontFamily: 'Times-Italic',
  },
  greeting: {
    marginBottom: 4,
  },
  intro: {
    marginBottom: 8,
  },
  tableBlock: {
    marginLeft: 18,
    marginBottom: 10,
  },
  tableBlockCompact: {
    marginLeft: 16,
    marginBottom: 8,
  },
  tableRow: {
    flexDirection: 'row',
    marginBottom: 2.5,
  },
  tableLabel: {
    width: 116,
  },
  tableColon: {
    width: 12,
  },
  tableValue: {
    flex: 1,
  },
  paragraph: {
    marginBottom: 8,
    textAlign: 'justify',
  },
  paragraphCompact: {
    marginBottom: 6,
    textAlign: 'justify',
  },
  thanksParagraph: {
    marginBottom: 18,
    textAlign: 'justify',
  },
  thanksParagraphCompact: {
    marginBottom: 12,
    textAlign: 'justify',
  },
  signatureSectionSingle: {
    alignItems: 'flex-end',
    marginTop: 4,
  },
  signatureBoxSingle: {
    width: 205,
    alignItems: 'flex-start',
  },
  signatureRowDual: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  signatureColDual: {
    width: '45%',
    alignItems: 'flex-start',
  },
  signatureImageWrap: {
    height: 48,
    justifyContent: 'center',
    marginVertical: 4,
  },
  signatureImageWrapCompact: {
    height: 42,
    justifyContent: 'center',
    marginVertical: 3,
  },
  signatureImage: {
    maxWidth: 145,
    maxHeight: 46,
    objectFit: 'contain',
  },
  signatureSpacer: {
    height: 48,
    marginVertical: 4,
  },
  signatureSpacerCompact: {
    height: 42,
    marginVertical: 3,
  },
  inlineAttachmentSection: {
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 0.75,
    borderTopColor: '#999999',
  },
  inlineAttachmentLabel: {
    fontSize: 9.5,
    fontFamily: 'Times-Bold',
    marginBottom: 6,
  },
  inlineAttachmentImageWrap: {
    alignItems: 'center',
  },
  inlineAttachmentImage: {
    maxWidth: 320,
    maxHeight: 98,
    objectFit: 'contain',
  },
  attachmentPage: {
    fontFamily: 'Times-Roman',
    fontSize: 11,
    lineHeight: 1.4,
    color: '#111111',
    backgroundColor: '#FFFFFF',
    paddingTop: 48,
    paddingBottom: 48,
    paddingHorizontal: 58,
  },
  attachmentPageHeader: {
    borderBottomWidth: 1,
    borderBottomColor: '#111111',
    paddingBottom: 10,
    marginBottom: 18,
  },
  attachmentPageTitle: {
    fontFamily: 'Times-Bold',
    fontSize: 12.5,
    marginBottom: 4,
  },
  attachmentPageSubtitle: {
    fontSize: 10,
    color: '#333333',
  },
  attachmentPageImageBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachmentPageImage: {
    maxWidth: 465,
    maxHeight: 610,
    objectFit: 'contain',
  },
});

interface LetterDocumentProps {
  letters: LetterPayload[];
}

export function LetterDocument({ letters }: LetterDocumentProps) {
  return (
    <Document
      title="Surat Izin Tidak Mengikuti Perkuliahan"
      creator="Surat Izin Kuliah"
      producer="Surat Izin Kuliah"
    >
      {letters.map((letter, idx) => {
        const copy = buildLetterCopy(letter);
        const isInlineAttachment =
          copy.hasAttachmentImage && letter.attachmentLayout === 'inline';
        const isSeparateAttachment =
          copy.hasAttachmentImage &&
          letter.attachmentLayout === 'separate_page';

        const pageKey = `${letter.course.id}-${letter.tanggalIzin}-${idx}`;

        return (
          <Fragment key={pageKey}>
            <Page
              size="A4"
              style={
                isInlineAttachment
                  ? [styles.page, styles.pageCompact]
                  : styles.page
              }
            >
              <Text
                style={
                  isInlineAttachment
                    ? [styles.dateRow, styles.dateRowCompact]
                    : styles.dateRow
                }
              >
                {copy.dateHeader}
              </Text>

              <View
                style={
                  isInlineAttachment
                    ? [styles.metaBlock, styles.metaBlockCompact]
                    : styles.metaBlock
                }
              >
                <View style={styles.metaRow}>
                  <Text style={styles.metaLabel}>Perihal</Text>
                  <Text style={styles.metaColon}>:</Text>
                  <Text style={styles.metaValue}>{copy.subject}</Text>
                </View>
                {copy.attachmentLine ? (
                  <View style={styles.metaRow}>
                    <Text style={styles.metaLabel}>Lampiran</Text>
                    <Text style={styles.metaColon}>:</Text>
                    <Text style={styles.metaValueNormal}>
                      {copy.attachmentLine}
                    </Text>
                  </View>
                ) : null}
              </View>

              <View
                style={
                  isInlineAttachment
                    ? [styles.recipientBlock, styles.recipientBlockCompact]
                    : styles.recipientBlock
                }
              >
                <Text>Kepada Yth.</Text>
                <Text style={styles.bold}>{copy.salutationLine}</Text>
                <Text>{copy.lecturerCourseLine}</Text>
                <Text style={styles.italic}>{copy.placeLine}</Text>
              </View>

              <Text style={styles.greeting}>{copy.openingGreeting}</Text>
              <Text style={styles.intro}>{copy.openingIntro}</Text>

              <View
                style={
                  isInlineAttachment
                    ? [styles.tableBlock, styles.tableBlockCompact]
                    : styles.tableBlock
                }
              >
                {copy.biodataRows.map((row) => (
                  <View style={styles.tableRow} key={row.label}>
                    <Text style={styles.tableLabel}>{row.label}</Text>
                    <Text style={styles.tableColon}>:</Text>
                    <Text style={styles.tableValue}>{row.value}</Text>
                  </View>
                ))}
              </View>

              <Text
                style={
                  isInlineAttachment ? styles.paragraphCompact : styles.paragraph
                }
              >
                {copy.bodyLead}
              </Text>

              <View
                style={
                  isInlineAttachment
                    ? [styles.tableBlock, styles.tableBlockCompact]
                    : styles.tableBlock
                }
              >
                {copy.scheduleRows.map((row) => (
                  <View style={styles.tableRow} key={row.label}>
                    <Text style={styles.tableLabel}>{row.label}</Text>
                    <Text style={styles.tableColon}>:</Text>
                    <Text style={styles.tableValue}>{row.value}</Text>
                  </View>
                ))}
              </View>

              <Text
                style={
                  isInlineAttachment ? styles.paragraphCompact : styles.paragraph
                }
              >
                {copy.reasonParagraph}
              </Text>

              <Text
                style={
                  isInlineAttachment ? styles.paragraphCompact : styles.paragraph
                }
              >
                {copy.closingParagraph}
              </Text>

              <Text
                style={
                  isInlineAttachment
                    ? styles.thanksParagraphCompact
                    : styles.thanksParagraph
                }
              >
                {copy.closingThanks}
              </Text>

              {letter.signatureMode === 'student_and_guardian' ? (
                <View style={styles.signatureRowDual}>
                  <View style={styles.signatureColDual}>
                    <Text>{copy.guardianHeading}</Text>
                    <Text>{copy.guardianRelation}</Text>
                    {letter.assets.ttdWaliDataUrl ? (
                      <View
                        style={
                          isInlineAttachment
                            ? styles.signatureImageWrapCompact
                            : styles.signatureImageWrap
                        }
                      >
                        <Image
                          src={letter.assets.ttdWaliDataUrl}
                          style={styles.signatureImage}
                        />
                      </View>
                    ) : (
                      <View
                        style={
                          isInlineAttachment
                            ? styles.signatureSpacerCompact
                            : styles.signatureSpacer
                        }
                      />
                    )}
                    <Text style={styles.bold}>{copy.guardianName}</Text>
                  </View>

                  <View style={styles.signatureColDual}>
                    <Text>{copy.studentHeading}</Text>
                    <Text>{copy.studentRoleLabel}</Text>
                    {letter.assets.ttdMahasiswaDataUrl ? (
                      <View
                        style={
                          isInlineAttachment
                            ? styles.signatureImageWrapCompact
                            : styles.signatureImageWrap
                        }
                      >
                        <Image
                          src={letter.assets.ttdMahasiswaDataUrl}
                          style={styles.signatureImage}
                        />
                      </View>
                    ) : (
                      <View
                        style={
                          isInlineAttachment
                            ? styles.signatureSpacerCompact
                            : styles.signatureSpacer
                        }
                      />
                    )}
                    <Text style={styles.bold}>{copy.studentName}</Text>
                    <Text>{copy.studentNimLine}</Text>
                  </View>
                </View>
              ) : (
                <View style={styles.signatureSectionSingle}>
                  <View style={styles.signatureBoxSingle}>
                    <Text>{copy.studentHeading}</Text>
                    {letter.assets.ttdMahasiswaDataUrl ? (
                      <View
                        style={
                          isInlineAttachment
                            ? styles.signatureImageWrapCompact
                            : styles.signatureImageWrap
                        }
                      >
                        <Image
                          src={letter.assets.ttdMahasiswaDataUrl}
                          style={styles.signatureImage}
                        />
                      </View>
                    ) : (
                      <View
                        style={
                          isInlineAttachment
                            ? styles.signatureSpacerCompact
                            : styles.signatureSpacer
                        }
                      />
                    )}
                    <Text style={styles.bold}>{copy.studentName}</Text>
                    <Text>{copy.studentNimLine}</Text>
                  </View>
                </View>
              )}

              {isInlineAttachment && letter.assets.lampiranDataUrl ? (
                <View style={styles.inlineAttachmentSection}>
                  <Text style={styles.inlineAttachmentLabel}>
                    {copy.attachmentLabel}
                  </Text>
                  <View style={styles.inlineAttachmentImageWrap}>
                    <Image
                      src={letter.assets.lampiranDataUrl}
                      style={styles.inlineAttachmentImage}
                    />
                  </View>
                </View>
              ) : null}
            </Page>

            {isSeparateAttachment && letter.assets.lampiranDataUrl ? (
              <Page size="A4" style={styles.attachmentPage}>
                <View style={styles.attachmentPageHeader}>
                  <Text style={styles.attachmentPageTitle}>
                    {copy.attachmentLabel}
                  </Text>
                  <Text style={styles.attachmentPageSubtitle}>
                    Lampiran surat izin kuliah: {copy.studentName} (
                    {copy.studentNimLine}) | {letter.course.namaMatkul}
                  </Text>
                </View>
                <View style={styles.attachmentPageImageBox}>
                  <Image
                    src={letter.assets.lampiranDataUrl}
                    style={styles.attachmentPageImage}
                  />
                </View>
              </Page>
            ) : null}
          </Fragment>
        );
      })}
    </Document>
  );
}
