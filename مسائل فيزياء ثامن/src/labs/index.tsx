import type { LabKey } from '../data/types'
import { C } from './common'
import { ComponentLab, InclineLab, ScaleLab, VectorLab } from './labs1'
import { BalanceLab, ParallelLab } from './labs2'
import { CoulombLab, ElectronsLab, FactorLab, ThreeChargeLab, TriboLab } from './labs3'

export function Lab({ k }: { k: LabKey }) {
  switch (k) {
    case 'scale': return <ScaleLab />
    case 'perp': return <VectorLab init={[{ sub: '1', angle: 0, v: 60, max: 120, color: C.orange }, { sub: '2', angle: 90, v: 80, max: 120, color: C.teal }]} />
    case 'three': return <VectorLab balance init={[{ sub: '1', angle: 0, v: 30, max: 100, color: C.orange }, { sub: '2', angle: 90, v: 40, max: 100, color: C.teal }, { sub: '3', angle: 180, v: 50, max: 100, color: C.blue }]} />
    case 'comp': return <ComponentLab />
    case 'incline': return <InclineLab />
    case 'par-same': return <ParallelLab f1={25} f2={35} L={100} same lock />
    case 'par-pos': return <ParallelLab f1={20} f2={30} L={100} same lock />
    case 'par-opp': return <ParallelLab f1={75} f2={45} L={80} same={false} lock />
    case 'par-cmp': return <ParallelLab f1={20} f2={60} L={80} same compare />
    case 'balance': return <BalanceLab />
    case 'electrons': return <ElectronsLab />
    case 'tribo': return <TriboLab />
    case 'coulomb': return <CoulombLab />
    case 'factor': return <FactorLab />
    case 'charges3': return <ThreeChargeLab />
  }
}
