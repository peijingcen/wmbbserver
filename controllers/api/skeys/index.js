/**
 * Created by willwoo on 7/2/2017.
 */
'use strict';

var userModel = require('../../../models/user.js');
var crypto = require('crypto');

module.exports = function (router) {
  router.post('/', function (req, res) {
    var acco = req.body.acco;
    var code = req.body.code;

    var skey = crypto.createHash('md5').update(new Number(Math.random() * 10000).toFixed(0)
      + ' ' + acco).digest('hex');

    var rkey = crypto.createHash('md5').update(acco + code + skey).digest('hex').toUpperCase();

    userModel.newRkey(acco, rkey, function(result) {
      if (result) {
        res.end('{"err":true,"errMsg":"请求SKEY失败。"}');
      }
      else {
        res.end('{"err":false,"errMsg":"","skey":"' + skey + '"}');
      }
    });
  });
};
