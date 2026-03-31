/*
* send request
*/

const request = require('request');

function sendRequest(options) {
  return new Promise((resolve, reject) => {
    request(options, (error, response, body) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(body, response);
    });
  });
}

module.exports = sendRequest;
