/**
 * Created by willwoo on 6/6/2017.
 */

'use strict';

var userModel = require('../../../models/user.js');
var respCommModel = require('../../../models/respComm.js');

module.exports = function (router) {

  router.get('/', function (req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function (result) {
      if (result) {
        respCommModel.getComms(req.query.userName, req.query.resp, function (err, result) {
          res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' +
            JSON.stringify(result) + '}');
        });
      }
      else {
        res.end('{"err":true,"errMsg":"登录失效。"}');
      }
    });
  });

  router.post('/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function (result) {
      if (result) {
        respCommModel.makeComm(req.body.userName, req.body.resp, req.body.comm, function () {
          res.end('{"err":false,"errMsg":""}');
        })
      }
      else {
        res.end('{"err":true,"errMsg":"登录失效。"}');
      }
    });
  });
};