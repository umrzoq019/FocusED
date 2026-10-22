import { taskOneChartLayout, taskOneNumber } from '../lib/ielts-task-one-chart.mjs';
import styles from './ielts-task-one-chart.module.css';

/** The visible table is the exact data source, including for non-visual study. */
export default function IeltsTaskOneChart({ diagram }) {
    const layout = taskOneChartLayout(diagram), baseline = layout.top + layout.plotHeight;
    return <div className={styles.chart}>
        <ul className={styles.legend} aria-label="Chart legend">{diagram.series.map((series, index) => <li key={series.name}><span className={styles.swatch} data-series={index} aria-hidden="true"/>{series.name}</li>)}</ul>
        <div className={styles.scroll} tabIndex={0} role="region" aria-label={`${diagram.title}: scrollable chart; exact values follow in a table`}>
            <svg viewBox={`0 0 ${layout.width} ${layout.height}`} className={styles.plot} role="img" aria-label={`${diagram.title}. ${diagram.unit}. Exact values are in the table below.`}>
                <title>{diagram.title}</title>
                <desc>{diagram.kind === 'line' ? 'Line chart' : 'Grouped bar chart'} showing {diagram.series.map(series => series.name).join(' and ')} by {diagram.categoryLabel.toLowerCase()}. Values use a zero baseline. Read the following table for every plotted value.</desc>
                <text className={styles.unit} x={layout.left} y="19">{diagram.unit}</text>
                {layout.ticks.map(tick => <g key={tick.value}><line className={styles.grid} x1={layout.left} x2={layout.left + layout.plotWidth} y1={tick.y} y2={tick.y}/><text className={styles.tick} x={layout.left - 12} y={tick.y + 4} textAnchor="end">{taskOneNumber(tick.value)}</text></g>)}
                <line className={styles.axis} x1={layout.left} x2={layout.left + layout.plotWidth} y1={baseline} y2={baseline}/>
                {layout.categories.map(category => <text key={category.label} className={styles.category} x={category.x} y={baseline + 26} textAnchor="middle">{category.label}</text>)}
                <text className={styles.unit} x={layout.left + layout.plotWidth / 2} y={layout.height - 12} textAnchor="middle">{diagram.categoryLabel}</text>
                {layout.series.map((series, index) => <g key={series.name} className={styles.series} data-series={index}>
                    {diagram.kind === 'line' && <polyline className={styles.line} points={series.points.map(point => `${point.x},${point.y}`).join(' ')}/>}
                    {series.points.map((point, categoryIndex) => diagram.kind === 'line'
                        ? <g key={categoryIndex}><circle className={styles.point} cx={point.x} cy={point.y} r="5"><title>{`${series.name}, ${diagram.categories[categoryIndex]}: ${taskOneNumber(point.value)} ${diagram.unit}`}</title></circle><text className={styles.value} x={point.x} y={point.y - 13} textAnchor="middle">{taskOneNumber(point.value)}</text></g>
                        : <rect key={categoryIndex} className={styles.bar} x={point.barX} y={point.y} width={point.barWidth - 3} height={point.barHeight} rx="2"><title>{`${series.name}, ${diagram.categories[categoryIndex]}: ${taskOneNumber(point.value)} ${diagram.unit}`}</title></rect>)}
                </g>)}
            </svg>
        </div>
        <div className={styles.tableScroll} tabIndex={0} role="region" aria-label={`${diagram.title}: exact data`}><table>
            <caption>Exact values · {diagram.unit}</caption>
            <thead><tr><th scope="col">{diagram.categoryLabel}</th>{diagram.series.map(series => <th scope="col" key={series.name}>{series.name}</th>)}</tr></thead>
            <tbody>{diagram.categories.map((category, index) => <tr key={category}><th scope="row">{category}</th>{diagram.series.map(series => <td key={series.name}>{taskOneNumber(series.values[index])}</td>)}</tr>)}</tbody>
        </table></div>
    </div>;
}
