/**
 * Created by willwoo on 16/12/2016.
 */

'use strict';

var userModel = require('../../../models/user.js');
var chatModel = require('../../../models/meetChat.js');

module.exports = function (router) {
  router.get('/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function (result) {
      if (result) {
        chatModel.getChats(req.query.meet, function (err, result) {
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
          chatModel.callChat(result[0].user, req.body.meetChat, req.body.msci, function (err, result) {
            if (err) {
              res.end('{"err":true,"errMsg":"约谈失败。"}');
            }
            else {
              res.end('{"err":false,"errMsg":"","meetChat":' + req.body.meetChat + '}');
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