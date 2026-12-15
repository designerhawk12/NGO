// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Vehicles from './Vehicles'
import type { Vehicle } from '../types'
const state = vi.hoisted(() => ({
  remove: vi.fn(), list: vi.fn(), summary: vi.fn(), drivers: vi.fn(), notify: vi.fn(),
  deleteClick: undefined as undefined | (() => Promise<void>),
}))
vi.mock('../features/vehicles/api', () => ({
  deleteVehicle: state.remove, fetchVehicles: state.list,
  fetchFleetSummary: state.summary, fetchDrivers: state.drivers,
}))
vi.mock('../api/auth', () => ({ isLiveAuthConfigured: () => true }))
vi.mock('../features/pickups/adapters', () => ({
  isLiveAdmin: () => true, map409ErrorMessage: (e: Error) => e.message,
}))
vi.mock('../components/vehicles/VehicleList', () => ({
  default: ({ vehicles, onDeleteVehicle, deleting }: {
    vehicles: Vehicle[]; onDeleteVehicle: (v: Vehicle) => Promise<void>; deleting: boolean
  }) => {
    if (vehicles[0]) state.deleteClick = () => onDeleteVehicle(vehicles[0])
    return <div>{vehicles.map(v => <span key={v.vehicleId}>{v.registrationNumber}</span>)}
      <button disabled={deleting} onClick={() => { void state.deleteClick?.() }}>Delete</button></div>
  },
}))
vi.mock('../components/vehicles/MaintenanceList', () => ({ default: () => null }))
vi.mock('../components/vehicles/MaintenanceModal', () => ({ default: () => null }))
vi.mock('../components/vehicles/VehicleDetailModal', () => ({ default: () => null }))
vi.mock('../components/vehicles/VehicleModal', () => ({ default: () => null }))
const id = 'a0000000-0000-4000-8000-000000000001'
const item = { id, registrationNumber: 'KA01TEST', kind: 'VAN', status: 'ACTIVE', capacityKg: 100 }
let container: HTMLDivElement
let root: Root
function Harness() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  return <Vehicles vehicles={vehicles} setVehicles={setVehicles} maintenanceRecords={[]}
    setMaintenanceRecords={() => {}} drivers={[]} assignments={[]} events={[]} notify={state.notify} />
}
beforeEach(async () => {
  vi.clearAllMocks()
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  state.list.mockResolvedValue({ items: [item] })
  state.summary.mockResolvedValue({})
  state.drivers.mockResolvedValue({ items: [] })
  state.remove.mockResolvedValue({ success: true })
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  await act(async () => { root.render(<Harness />) })
})
afterEach(async () => {
  await act(async () => { root.unmount() })
  container.remove()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})
describe('confirmed fleet deletion', () => {
  it('refreshes the authoritative list before notifying success', async () => {
    state.list.mockResolvedValue({ items: [] })
    await act(async () => { await state.deleteClick!() })
    expect(state.remove).toHaveBeenCalledExactlyOnceWith(id)
    expect(state.list).toHaveBeenCalledTimes(2)
    expect(container.textContent).not.toContain('KA01TEST')
    expect(state.notify).toHaveBeenCalledWith(expect.stringContaining('deleted successfully'), 'success')
  })
  it('retains the vehicle and shows the backend error after rejection', async () => {
    state.remove.mockRejectedValue(new Error('Vehicle has a fixed Driver'))
    await act(async () => { await state.deleteClick!() })
    expect(container.textContent).toContain('KA01TEST')
    expect(state.list).toHaveBeenCalledOnce()
    expect(state.remove).toHaveBeenCalledOnce()
    expect(state.notify).toHaveBeenCalledExactlyOnceWith('Vehicle has a fixed Driver', 'error')
  })
  it('reports refresh failure without falsely reporting complete success', async () => {
    state.list.mockRejectedValue(new Error('Network unavailable'))
    await act(async () => { await state.deleteClick!() })
    expect(container.textContent).toContain('KA01TEST')
    expect(state.notify).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('refreshing the fleet failed'), 'error')
  })
  it('suppresses a second request while deletion is pending', async () => {
    let resolve!: (result: { success: boolean }) => void
    state.remove.mockImplementation(() => new Promise(r => { resolve = r }))
    let pending!: Promise<void>
    await act(async () => { pending = state.deleteClick!(); await state.deleteClick!() })
    expect(container.querySelector('button[disabled]')).not.toBeNull()
    expect(state.remove).toHaveBeenCalledOnce()
    await act(async () => { resolve({ success: true }); await pending })
  })
})
