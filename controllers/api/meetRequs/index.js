/**
 * Created by willwoo on 16/12/2016.
 */

'use strict';

var userModel = require('../../../models/user.js');
var requModel = require('../../../models/meetRequ.js');

module.exports = function (router) {
  router.get('/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function (result) {
      if (result) {
        switch (req.query.servType.toString()) {
          case '2':
            requModel.getT2Requs(req.query.meetChat, function (err, result) {
              if (err) {
                res.end('{"err":true,"errMsg":"获取列表失败。"}');
              }
              else {
                res.end('{"err":false,"errMsg":"","rows":' + JSON.stringify(result) + '}');
              }
            });
          case '3':
            requModel.getT3Requs(req.query.meetChat, function (err, result) {
              if (err) {
                res.end('{"err":true,"errMsg":"获取列表失败。"}');
              }
              else {
                res.end('{"err":false,"errMsg":"","rows":' + JSON.stringify(result) + '}');
              }
            });
          default:
            requModel.getT1Requs(req.query.meetChat, function (err, result) {
              if (err) {
                res.end('{"err":true,"errMsg":"获取列表失败。"}');
              }
              else {
                res.end('{"err":false,"errMsg":"","rows":' + JSON.stringify(result) + '}');
              }
            });
        }
      }
      else {
        res.end('{"err":true,"errMsg":"登录失效。"}');
      }
    });
  });

  router.post('/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
      if (result) {
        requModel.newRequ(req.body.meetChat, req.body.serv, req.body.servOpti, req.body.port, req.body.depaPort,
          req.body.destPort, req.body.carr, function (err, result) {
          if (err) {
            res.end('{"err":true,"errMsg":"新建需求失败。"}');
          }
          else {
            res.end('{"err":false,"errMsg":"","meetChat":' + result.insertId + '}');
          }
        });
      }
      else {
        res.end('{"err":true,"errMsg":"登录失效。"}');
      }
    });
  });

  router.delete('/:requ/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
      if (result) {
        requModel.deleteRequ(req.params.requ, function (err, result) {
          if (err) {
            res.end('{"err":true,"errMsg":"删除需求失败。"}');
          }
          else {
            res.end('{"err":false,"errMsg":""}');
          }
        });
      }
      else {
        res.end('{"err":true,"errMsg":"登录失效。"}');
      }
    });
  });
};