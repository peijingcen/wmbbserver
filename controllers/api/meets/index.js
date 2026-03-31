
'use strict';

var userModel = require('../../../models/user.js');
var meetModel = require('../../../models/meeting.js');

module.exports = function (router) {
  router.get('/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function (result) {
      if (result) {
        meetModel.getMeetings(req.query.userName, function (err, result) {
          if (err) {
            res.end('{"err":true,"errMsg":"获取列表失败。"}');
          }
          else {
            res.end('{"err":false,"errMsg":"","rows":' + JSON.stringify(result) + '}');
          }
        });
      }
      else {
        res.end('{"err":true,"errMsg":"登录失效。"}');
      }
    });
  });

  router.post('/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
      if (result) {
        userModel.getUserId(req.body.userName, function (err, result) {
          meetModel.joinMeeting(result[0].user, req.body.meet, function (err, result) {
            if (err) {
              res.end('{"err":true,"errMsg":"报名失败。"}');
            }
            else {
              res.end('{"err":false,"errMsg":"","meetChat":' + result.insertId + '}');
            }
          });
        });
      }
      else {
        res.end('{"err":true,"errMsg":"token失效。"}');
      }
    });
  });

  router.put('/:meet/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
      if (result) {
        userModel.getUserId(req.body.userName, function (err, result) {
          meetModel.abseMeeting(result[0].user, req.params.meet, function (err, result) {
            if (err) {
              res.end('{"err":true,"errMsg":"缺席失败。"}');
            }
            else {
              res.end('{"err":false,"errMsg":"","meet":' + req.params.meet + '}');
            }
          });
        });
      }
      else {
        res.end('{"err":true,"errMsg":"token失效。"}');
      }
    });
  });
};