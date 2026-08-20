import { distanceMeters, validateFix } from '../utils/geofence';
const site = { id:'s', name:'Site', latitude:31.6200, longitude:74.8700, radiusMeters:150 };
test('distance is zero at site', () => expect(distanceMeters({latitude:31.62,longitude:74.87,accuracy:10,isMock:false,capturedAt:''}, site)).toBeLessThan(1));
test('rejects accuracy worse than 100m', () => expect(validateFix({latitude:31.62,longitude:74.87,accuracy:101,isMock:false,capturedAt:''}, site).reason).toBe('accuracy'));
test('rejects outside radius', () => expect(validateFix({latitude:31.6218,longitude:74.87,accuracy:10,isMock:false,capturedAt:''}, site).ok).toBe(false));
test('accepts good in-range fix', () => expect(validateFix({latitude:31.6203,longitude:74.8702,accuracy:20,isMock:false,capturedAt:''}, site).ok).toBe(true));
