// Sample data for every admin page, in one place so the pages agree with each other.
// The demo is set on Tuesday 22 December 2026, 8:40 in the morning.
globalThis.DATA = (() => {
  const people = [
    { name: 'Priya Sharma', ini: 'PS', mobile: '98765 43210', email: 'priya.sharma@example.com', bday: '22 December', ann: '2 February', joined: '3 December', ref: '', alert: 125000, offers: [0, 2, 3], msgs: [['Birthday wish and gift', 'Today, 8:30 am'], ['Wedding season offer', '4 December']] },
    { name: 'Anil Kapoor', ini: 'AK', mobile: '98110 22334', email: 'anil.k@example.com', bday: '9 July', ann: '22 December', joined: '18 September', ref: 'Rahul Mehta', alert: 126000, offers: [2, 3], msgs: [['Wedding season offer', '1 December']] },
    { name: 'Rohit Verma', ini: 'RV', mobile: '99887 11223', email: '', bday: '22 December', ann: '', joined: '18 December', ref: '', alert: 0, offers: [2, 3], msgs: [] },
    { name: 'Sunita Rao', ini: 'SR', mobile: '97000 45566', email: 'sunita.rao@example.com', bday: '23 December', ann: '11 May', joined: '12 October', ref: 'Priya Sharma', alert: 124000, offers: [2, 3], msgs: [['Wedding season offer', '1 December']] },
    { name: 'Deepak Jain', ini: 'DJ', mobile: '98200 99887', email: 'deepak.jain@example.com', bday: '3 April', ann: '25 December', joined: '4 August', ref: '', alert: 125000, offers: [2, 3], msgs: [['Wedding season offer', '1 December']] },
    { name: 'Kavita Menon', ini: 'KM', mobile: '99011 77880', email: '', bday: '27 December', ann: '', joined: '19 December', ref: 'Sunita Rao', alert: 0, offers: [2], msgs: [] },
    { name: 'Rahul Mehta', ini: 'RM', mobile: '98900 12345', email: 'rahul.m@example.com', bday: '30 January', ann: '14 February', joined: '2 June', ref: '', alert: 122000, offers: [2, 3], msgs: [['Review request', '17 December']] },
    { name: 'Neha Gupta', ini: 'NG', mobile: '98765 00112', email: 'neha.g@example.com', bday: '12 August', ann: '', joined: '21 November', ref: 'Rahul Mehta', alert: 0, offers: [3], msgs: [['Review request', '20 December']] },
    { name: 'Vikram Singh', ini: 'VS', mobile: '98123 45678', email: '', bday: '5 November', ann: '9 January', joined: '7 January', ref: '', alert: 127000, offers: [2], msgs: [['Wedding season offer', '1 December']] },
  ];
  // auto: a gift that is sent by itself and lasts `valid` from that day.
  const offers = [
    { name: 'Birthday gift', off: 10, code: 'BDAY-NAME10', who: 'Customers with a birthday', auto: true, on: true, valid: '7 days', used: 21 },
    { name: 'Anniversary gift', off: 10, code: 'ANNIV-NAME10', who: 'Customers with an anniversary', auto: true, on: true, valid: '7 days', used: 8 },
    { name: 'Diwali Dhamaka', off: 25, code: 'DIWALI25', who: 'All customers', from: '2026-12-10', to: '2026-12-24', used: 14 },
    { name: 'Wedding season', off: 15, code: 'WED-NAME', who: 'All customers', from: '2026-12-01', to: '2027-02-05', used: 3 },
    { name: 'New Year surprise', off: 12, code: 'NY2027', who: 'All customers', from: '2026-12-31', to: '2027-01-07', used: 0 },
  ];
  // Customers waiting for 24K to fall to a price: [price, how many]
  const alerts = [[127000, 2], [126000, 4], [125000, 11], [124000, 7], [122000, 3]];
  // 90 days of the 24K rate per 10g, oldest first. Yesterday 1,26,800, today 1,27,400.
  const anchors = [[89, 121900], [75, 122700], [62, 121800], [50, 123100], [40, 122500], [30, 123400], [25, 124700], [20, 124000], [14, 125900], [10, 125200], [6, 126700], [3, 126200], [1, 126800], [0, 127400]];
  const rates = [];
  for (let ago = 89; ago >= 0; ago--) {
    const i = anchors.findIndex(a => a[0] <= ago), b = anchors[i], a = anchors[Math.max(0, i - 1)];
    const t = a[0] === b[0] ? 0 : (a[0] - ago) / (a[0] - b[0]);
    const wobble = ago > 1 ? Math.sin(ago * 2.1) * 190 + Math.sin(ago * 5.3) * 130 : 0;
    rates.push({ ago, v: Math.round((a[1] + (b[1] - a[1]) * t + wobble) / 50) * 50 });
  }
  return { people, offers, alerts, rates, total: 248 };
})();
