import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PoolClient } from 'pg';
import request from 'supertest';
const { query, verify, findUser } = vi.hoisted(() => ({ query: vi.fn(), verify: vi.fn(), findUser: vi.fn() }));
vi.mock('../db/pool', () => ({ getPool: () => ({ query }) }));
vi.mock('../auth/supabase', () => ({ verifySupabaseToken: verify }));
vi.mock('../auth/appUsers', () => ({ findOrCreateAppUser: findUser }));
import { app } from '../app';
import { deleteVehicle } from '../modules/vehicles/repository';
const id = 'a0000000-0000-4000-8000-000000000001';
const client = { query } as unknown as PoolClient;
beforeEach(() => {
  query.mockReset();
  verify.mockReset().mockResolvedValue({ authUserId: id, email: 'operator@example.test' });
  findUser.mockReset().mockResolvedValue({ id, authUserId: id, role: 'ADMIN' });
});
describe('vehicle deletion repository', () => {
  it('deletes only an unlinked vehicle and requires a returned ID', async () => {
    query.mockResolvedValueOnce({ rows: [{ id, assigned_driver_id: null }] })
      .mockResolvedValueOnce({ rows: [{ id }] });
    await expect(deleteVehicle(id, client)).resolves.toBe(true);
    expect(query).toHaveBeenLastCalledWith('DELETE FROM app.vehicles WHERE id = $1 RETURNING id', [id]);
    expect(query.mock.calls.every(([sql]) => !/DELETE FROM app.drivers/.test(sql))).toBe(true);
  });
  it('preserves a vehicle with a fixed employee Driver', async () => {
    query.mockResolvedValueOnce({ rows: [{ id, assigned_driver_id: 'driver' }] });
    await expect(deleteVehicle(id, client)).rejects.toMatchObject({ status: 409, code: 'VEHICLE_HAS_FIXED_DRIVER' });
    expect(query).toHaveBeenCalledOnce();
  });
  it('rejects an unknown vehicle', async () => {
    query.mockResolvedValueOnce({ rows: [] });
    await expect(deleteVehicle(id, client)).rejects.toMatchObject({ status: 404 });
    expect(query).toHaveBeenCalledOnce();
  });
  it('reports a concurrent removal without returning false success', async () => {
    query.mockResolvedValueOnce({ rows: [{ id, assigned_driver_id: null }] })
      .mockResolvedValueOnce({ rows: [] });
    await expect(deleteVehicle(id, client)).rejects.toMatchObject({ status: 404 });
  });
  it('reports a fixed Driver linked concurrently through the database guard', async () => {
    query.mockResolvedValueOnce({ rows: [{ id, assigned_driver_id: null }] })
      .mockRejectedValueOnce({ code: '23514', message: 'Vehicle has a fixed NGO employee driver and cannot be deleted. Retire it instead.' });
    await expect(deleteVehicle(id, client)).rejects.toMatchObject({ status: 409, code: 'VEHICLE_HAS_FIXED_DRIVER' });
    expect(query).toHaveBeenCalledTimes(2);
  });
  it('reports protected history as a conflict without deleting dependencies', async () => {
    query.mockResolvedValueOnce({ rows: [{ id, assigned_driver_id: null }] })
      .mockRejectedValueOnce({ code: '23503', detail: 'private database detail' });
    await expect(deleteVehicle(id, client)).rejects.toMatchObject({
      status: 409, message: expect.stringContaining('historical assignments'),
    });
    expect(query).toHaveBeenCalledTimes(2);
  });
});

describe('vehicle deletion API authorization', () => {
  it('requires authentication before reaching the repository', async () => {
    expect((await request(app).delete(`/api/v1/vehicles/${id}`)).status).toBe(401);
    expect(query).not.toHaveBeenCalled();
  });
  it('rejects a Donor without deleting records', async () => {
    findUser.mockResolvedValue({ id, authUserId: id, role: 'DONOR' });
    expect((await request(app).delete(`/api/v1/vehicles/${id}`).set('Authorization', 'Bearer verified')).status).toBe(403);
    expect(query).not.toHaveBeenCalled();
  });
  it('rejects a malformed vehicle ID', async () => {
    expect((await request(app).delete('/api/v1/vehicles/not-a-uuid').set('Authorization', 'Bearer verified')).status).toBe(400);
    expect(query).not.toHaveBeenCalled();
  });
  it('reports a missing vehicle to the authenticated Admin', async () => {
    query.mockResolvedValueOnce({ rows: [] });
    expect((await request(app).delete(`/api/v1/vehicles/${id}`).set('Authorization', 'Bearer verified')).status).toBe(404);
  });
});
