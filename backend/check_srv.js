import dns from 'dns';
const cluster = '2morfp3.mongodb.net';
dns.resolveSrv('_mongodb._tcp.' + cluster, (err, addresses) => {
    if (err) {
        console.error('SRV Resolution Failed:', err);
    } else {
        console.log('SRV Addresses:', addresses);
    }
});
