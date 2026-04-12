import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const MONGO_URI = process.env.MONGO_URI;
console.log('Testing connection to:', MONGO_URI.substring(0, 30) + '...');

import dns from 'dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);

const customLookup = (hostname, options, callback) => {
    if (hostname.includes('mongodb.net')) {
        dns.resolve4(hostname, (err, addresses) => {
            if (err || !addresses || addresses.length === 0) {
                return dns.lookup(hostname, options, callback);
            }
            callback(null, addresses[0], 4);
        });
    } else {
        return dns.lookup(hostname, options, callback);
    }
};

mongoose.connect(MONGO_URI, { 
    serverSelectionTimeoutMS: 15000,
    family: 4,
    lookup: customLookup
})

  .then(() => {
    console.log('SUCCESS: Connected to MongoDB');
    process.exit(0);
  })
  .catch(err => {
    console.error('FAILURE: Could not connect to MongoDB');
    console.error('Error Code:', err.code);
    console.error('Error Message:', err.message);
    console.error('Full Error:', JSON.stringify(err, null, 2));
    process.exit(1);
  });
