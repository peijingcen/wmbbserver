/**
 * Created by willwoo on 6/6/2017.
 */

'use strict';

var userModel = require('../../../models/user.js');
var consCommModel = require('../../../models/consComm.js');

module.exports = function (router) {

  router.get('/', function (req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function (result) {
      if (result) {
        consCommModel.getComms(req.query.userName, req.query.cons, function (err, result) {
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
        consCommModel.makeComm(req.body.userName, req.body.cons, req.body.comm, function () {
          res.end('{"err":false,"errMsg":""}');
        })
      }
      else {
        res.end('{"err":true,"errMsg":"登录失效。"}');
      }
    });
  });
};