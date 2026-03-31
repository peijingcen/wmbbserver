'use strict';

var userModel = require('../../../models/user.js');
var scorModel = require('../../../models/scor.js');

module.exports = function (router) {
  //详情
  router.get('/:repl/', function (req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function (result) {
      if (result) {
        if (req.query.isRepl){
          scorModel.getRepl(req.params.repl, function (err, resRepl) {
            if(resRepl.length > 0) {
              if(req.query.isCarr){
                scorModel.getReplScorCarr(resRepl[0].serv, resRepl[0].depaPort, resRepl[0].carr, resRepl[0].destPort, function (err, result) {
                  if (!err){
                    res.end('{\"err\":false,\"errMsg\":\"\",\"scor\":'+ result.scor +',\"allRepl\":'+ result.allRepl +
                      ',\"winRepl\":'+ result.winRepl +',\"scorNum\":'+ result.scorNum +',\"scors\":' + JSON.stringify(result.scors) + '}');
                  }
                  else {
                    res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                  }
                })
              }
              else {
                scorModel.getReplScor(resRepl[0].repler, resRepl[0].serv, resRepl[0].depaPort, resRepl[0].carr,
                  resRepl[0].destPort, function (err, result) {
                    if (!err){
                      res.end('{\"err\":false,\"errMsg\":\"\",\"scor\":'+ result.scor +',\"allRepl\":'+ result.allRepl +
                        ',\"winRepl\":'+ result.winRepl +',\"scorNum\":'+ result.scorNum +',\"scors\":' + JSON.stringify(result.scors) + '}');
                    }
                    else {
                      res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                    }
                  })
              }
            }
            else {
              res.end('{\"err\":true,\"errMsg\":\"该回盘不存在。\"}');
            }
          })
        }
        else if(req.query.isResp) {
          scorModel.getResp(req.params.repl, function (err, resRepl) {
            if(resRepl.length > 0) {
              scorModel.getRespScor(resRepl[0].resper, resRepl[0].serv, resRepl[0].servOpti, resRepl[0].port, function (err, result) {
                if (!err){
                  res.end('{\"err\":false,\"errMsg\":\"\",\"scor\":'+ result.scor +',\"allResp\":'+ result.allResp +
                    ',\"winResp\":'+ result.winResp +',\"scorNum\":'+ result.scorNum +',\"scors\":' + JSON.stringify(result.scors) + '}');
                }
                else {
                  res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                }
              })
            }
            else {
              res.end('{\"err\":true,\"errMsg\":\"该回复不存在。\"}');
            }
          })
        }
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });
};