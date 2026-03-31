'use strict';

var userModel = require('../../../models/user.js');
var offlMsgModel = require('../../../models/offlMsg.js');

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    if (req.query.token) {
      userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
        if (result) {
          if (req.query.unread) {
            offlMsgModel.getMsgUnread(req.query.userName, function(err, result) {
              if (!err) {
                res.end('{\"err\":false,\"errMsg\":\"\",\"unreadCount\":' + result[0].unreadCount + '}');
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
              }
            });
          }
          else {
            userModel.getUserId(req.query.userName, function(err, resUser) {
              offlMsgModel.getOfflMsgCount(resUser[0].user, req.query.otUser, req.query.path, req.query.sendTimeFrom,
                req.query.sendTimeTo, req.query.IsRead, function(err, resultCount) {
                  if (!err) {
                    offlMsgModel.getOfflMsgs(req.query.rowCount, req.query.pageIndex, resUser[0].user, req.query.otUser,
                      req.query.path, req.query.sendTimeFrom, req.query.sendTimeTo, req.query.IsRead, function(err, result) {
                        if (!err) {
                          res.end('{\"err\":false,\"errMsg\":\"\",\"totalRows\":' + resultCount[0].totalRows +
                            ',\"rowCount\":' + result.length + ',\"rows\":' + JSON.stringify(result) + '}');
                          if (result.length > 0){
                            offlMsgModel.readOfflMsg(resUser[0].user, req.query.otUser);
                          }
                        }
                        else {
                          res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                        }
                      });
                  }
                  else {
                    res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                  }
                });
            });
          }
        }
        else {
          res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
        }
      });
    }
  });

  //新建
  router.post('/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
      if (result) {
        userModel.getUserId(req.body.userName, function(err, resUser){
          offlMsgModel.addOfflMsg(resUser[0].user, req.body.reciUser, req.body.tit, req.body.msg, function(err, result) {
            if (!err) {
              res.end('{\"err\":false,\"errMsg\":\"\",\"offlMsg\":' + result.insertId + '}');
            }
            else {
              res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
            }
          });
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"token失效。\"}');
      }
    });
  });

  //修改
  router.put('/:offlMsg/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
      if (result) {
        userModel.getUserId(req.body.userName, function(err, resUser){
          offlMsgModel.editOfflMsg(req.params.offlMsg, resUser[0].user, req.body.path, function(err, result) {
            if (result.affectedRows) {
              res.end('{\"err\":false,\"errMsg\":\"\",\"offlMsg\":' + req.params.offlMsg + '}');
            }
            else {
              res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
            }
          });
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"token失效。\"}');
      }
    });
  });
};