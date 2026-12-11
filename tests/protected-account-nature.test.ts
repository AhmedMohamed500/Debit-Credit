import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {describe,expect,it} from 'vitest';

// Retain the approved account catalog and inspector, including the reviewed example and pilot updates.
const protectedFiles:Record<string,string>={
 'data/account-learning-guide.ts':'84b85493ad73e213fb5ccd884d87191f42088baa14086f6780c954eee4aeb992',
 'components/academy/account-city.tsx':'be98466f19ad1358c587427ea7700e7c4507dc235e2f565cdc65954d4f3edbce',
 'app/account-city.css':'c2d17cb3acc095558bdcf4e714c0a9d6c6d8eb3a95dfce9afeff479981c32a35',
 'lib/account-city.ts':'f4ccc5f939a6ad064a0eb6d8a7288cfef7e8bfe205458c0214eca24de51a0684',
 'app/[locale]/account-guide/page.tsx':'73773caa0e5e77622193be3a4eebff46ca089c496a361530050309b3321e8e0c',
};
describe('protected Account City and authoritative accounting source',()=>{it('keeps the approved account data and active city implementation fingerprint',()=>{for(const[file,expected]of Object.entries(protectedFiles)){const source=readFileSync(resolve(process.cwd(),file),'utf8').replace(/\r\n/g,'\n'),hash=createHash('sha256').update(source).digest('hex');expect(hash,`${file} is protected`).toBe(expected)}})});
