import type { FillBranch } from '../../exam/types'
import { richToText, toEnglishDigits } from '../../lib/chem'
import { Rich } from '../Formula'
import type { InputProps } from './types'

const clean = (raw: string) => toEnglishDigits(raw).replace(/\D/g, '').slice(0, 3)

export function FillInput({ branch, value = {}, onChange }: InputProps<FillBranch, Record<string, string>>) {
  const field = (id: string, label: string) => (
    <input
      type="text"
      inputMode="numeric"
      autoComplete="off"
      className="num-input"
      name={`${branch.id}-${id}`}
      aria-label={richToText(label)}
      value={value[id] ?? ''}
      onChange={(event) => onChange({ ...value, [id]: clean(event.target.value) })}
    />
  )

  if (branch.table) {
    return (
      <div className="surface overflow-hidden">
        <table className="lab-table -m-px w-[calc(100%+2px)]">
          <thead>
            <tr>
              {branch.table.head.map((cell) => (
                <th key={cell} scope="col">
                  <Rich text={cell} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {branch.table.rows.map((row) => (
              <tr key={row.label}>
                <th scope="row">
                  <Rich text={row.label} />
                </th>
                {row.cells.map((cell, index) =>
                  typeof cell === 'string' ? (
                    <td key={index} className="font-formula text-[1.15rem]">
                      {cell}
                    </td>
                  ) : (
                    <td key={index}>
                      <span className="inline-block [&_.num-input]:w-16">
                        {field(cell.item, branch.items.find((item) => item.id === cell.item)?.label ?? '')}
                      </span>
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <div className="surface divide-y divide-line">
      {branch.items.map((item) => (
        <label key={item.id} className="flex items-center justify-between gap-5 px-5 py-3.5">
          <span className="leading-relaxed">
            <Rich text={item.label} />
          </span>
          {field(item.id, item.label)}
        </label>
      ))}
    </div>
  )
}
