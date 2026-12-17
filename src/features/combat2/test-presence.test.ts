import {describe,expect,it,vi} from 'vitest';
import {heartbeatCombat2Presence,heartbeatCombat2TestPresence,logoutCombat2Presence} from './session-access';

describe('Combat2 Test Arena presence heartbeat',()=>{
 it('sends identity only and accepts the server classification',async()=>{
  const rpc=vi.fn().mockResolvedValue({data:{ok:true,kind:'present'},error:null});
  await expect(heartbeatCombat2TestPresence('aaaaaaaa-0000-4000-8000-000000000001','bbbbbbbb-0000-4000-8000-000000000001',{rpc})).resolves.toBe(true);
  expect(rpc).toHaveBeenCalledWith('combat2_test_presence_heartbeat',{_arena_id:'aaaaaaaa-0000-4000-8000-000000000001',_character_id:'bbbbbbbb-0000-4000-8000-000000000001'});
  expect(JSON.stringify(rpc.mock.calls)).not.toMatch(/seen|timestamp|active/);
 });
 it('fails closed on refusal, malformed data, and transport failure',async()=>{
  for(const result of [{data:{ok:false,kind:'not_authorized'},error:null},{data:{ok:true},error:null},{data:null,error:{message:'no'}}])
   await expect(heartbeatCombat2TestPresence('a','b',{rpc:vi.fn().mockResolvedValue(result)})).resolves.toBe(false);
 });
});

describe('ordinary-world Combat2 presence heartbeat',()=>{
 it('sends only the owned character identity and trusts server time',async()=>{
  const rpc=vi.fn().mockResolvedValue({data:{ok:true,kind:'present'},error:null});
  await expect(heartbeatCombat2Presence('bbbbbbbb-0000-4000-8000-000000000001',{rpc})).resolves.toBe(true);
  expect(rpc).toHaveBeenCalledWith('combat2_presence_heartbeat',{_character_id:'bbbbbbbb-0000-4000-8000-000000000001'});
  expect(JSON.stringify(rpc.mock.calls)).not.toMatch(/seen|timestamp|active|user/);
 });
 it('fails closed on refusal, malformed data, and transport failure',async()=>{
  for(const result of [{data:{ok:false,kind:'not_authorized'},error:null},{data:{ok:true},error:null},{data:null,error:{message:'no'}}])
   await expect(heartbeatCombat2Presence('b',{rpc:vi.fn().mockResolvedValue(result)})).resolves.toBe(false);
 });
});

describe('ordinary-world Bond presence logout',()=>{
 it('uses the owner-checked server logout marker without browser timestamps',async()=>{
  const rpc=vi.fn().mockResolvedValue({data:{ok:true,kind:'signed_out'},error:null});
  await expect(logoutCombat2Presence('bbbbbbbb-0000-4000-8000-000000000001',{rpc})).resolves.toBe(true);
  expect(rpc).toHaveBeenCalledWith('combat2_presence_logout',{_character_id:'bbbbbbbb-0000-4000-8000-000000000001'});
  expect(JSON.stringify(rpc.mock.calls)).not.toMatch(/seen|timestamp|user/);
 });
 it('fails closed on refusal and transport failure',async()=>{
  for(const result of [{data:{ok:false,kind:'not_authorized'},error:null},{data:{ok:true},error:null},{data:null,error:{message:'no'}}])
   await expect(logoutCombat2Presence('b',{rpc:vi.fn().mockResolvedValue(result)})).resolves.toBe(false);
 });
});
