import RevealText from '../../components/RevealText'

export default function SectionHead() {
  return (
    <div className="section-head">
      <div>
        <p className="eyebrow">
          <RevealText text="Client words" />
        </p>
        <RevealText as="h2" className="h2" text="In their own words." />
      </div>
      <RevealText
        as="p"
        className="section-head__note"
        text="Signed off, unedited."
      />
    </div>
  )
}
