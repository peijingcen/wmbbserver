/**
 * Created by willwoo on 6/6/2017.
 */

'use strict';

var userModel = require('../../../models/user.js');
var enquCommModel = require('../../../models/enquComm.js');

module.exports = function (router) {

  router.get('/', function (req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function (result) {
      if (result) {
        enquCommModel.getComms(req.query.userName, req.query.enqu, function (err, result) {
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
        enquCommModel.makeComm(req.body.userName, req.body.enqu, req.body.comm, function () {
          res.end('{"err":false,"errMsg":""}');
        })
      }
      else {
        res.end('{"err":true,"errMsg":"登录失效。"}');
      }
    });
  });
};