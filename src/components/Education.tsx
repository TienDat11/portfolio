import { portfolioData } from '../data/portfolio'

export default function Education() {
  const { education } = portfolioData
  return (
    <div id="education" className="edu">
      <h3 className="lbl">Education</h3>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Education table, scrolls horizontally">
        <table className="civ-table">
          <caption className="sr-only">Education</caption>
          <thead>
            <tr>
              <th scope="col">School</th>
              <th scope="col">Degree</th>
              <th scope="col">Period</th>
            </tr>
          </thead>
          <tbody>
            {education.map((e) => (
              <tr key={e.school}>
                <td>{e.school}</td>
                <td>{e.degree}</td>
                <td className="mono">{e.period}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
