'use strict';

var userModel = require('../../../models/user.js');
var frndModel = require('../../../models/frnd.js');

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    if (req.query.token) {
      userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
        if (result) {
          frndModel.getFrnds(req.query.userName, req.query.yuser, function(err, result) {
            if (!err) {
              res.end('{\"err\":false,\"errMsg\":\"\",\"rows\":' + JSON.stringify(result) + '}');
            }
            else {
              res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
            }
          });
        }
        else {
          res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
        }
      });
    }
  });

  //状态
  router.get('/:yuser/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        frndModel.getFrndStatus(req.query.userName, req.params.yuser, function(err, result) {
          if (result.length) {
            res.end('{\"err\":false,\"errMsg\":\"\",\"rows\":' + JSON.stringify(result) + '}');
          }
          else {
            res.end('{\"err\":true,\"errMsg\":\"用户不存在。\"}');
          }
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });

  //新建
  router.post('/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
      if (result) {
        frndModel.existsFrnd(req.body.userName, req.body.otherUser, function(err, result) {
          if (result.length) {
            res.end('{\"err\":true,\"errMsg\":\"该用户已经是你好友。\"}');
          }
          else {
            frndModel.addFrnd(req.body.userName, req.body.otherUser, req.body.fgrp, req.body.labe, function(err, result) {
              res.end('{\"err\":false,\"errMsg\":\"\",\"frnd\":' + result.insertId + '}');
            });
          }
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });

  //修改
  router.put('/:frnd/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
      if (result) {
        if (req.body.del) {
          frndModel.checkFrnd(req.body.userName, req.params.frnd, function(err, result) {
            if (result.length < 1) {
              res.end('{\"err\":true,\"errMsg\":\"该用户不是你好友。\"}');
            }
            else {
              frndModel.delFrnd(req.params.frnd, function(err, result) {
                res.end('{\"err\":false,\"errMsg\":\"\",\"frnd\":' + req.params.frnd + '}');
              });
            }
          });
        }
        else {
          frndModel.checkFgrp(req.body.userName, req.body.fgrp, function(err, result) {
            if (result.length < 1) {
              res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
            }
            else {
              frndModel.editFrnd(req.params.frnd, req.body.fgrp, req.body.labe, function(err, result) {
                if (result.affectedRows) {
                  res.end('{\"err\":false,\"errMsg\":\"\",\"frnd\":' + req.params.frnd + '}');
                }
                else {
                  res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                }
              });
            }
          });
        }
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });
};