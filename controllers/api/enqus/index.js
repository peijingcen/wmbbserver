'use strict';

var fs = require('fs');
var path = require('path');
var userModel = require('../../../models/user.js');
var enquModel = require('../../../models/enqu.js');
var perscoreModel = require('../../../models/perscore.js');
var cabDepoModel = require('../../../models/cabDepo.js');

module.exports = function (router) {

  router.post('/', function (req, res) {
    var score,balance,compName,compAlia;
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function (result) {
    	console.log(10);
      if (result) {
      	console.log(0);
        userModel.getUserSystPriv(req.body.user, function (err, result) {
        	console.log(result);
          if (result.length && result[0].enqu) {
          	console.log(1);
            if (req.body.isGuar == 1){
              cabDepoModel.getcabResidual(req.body.userName, req.body.user, function(err,resResi){
              	console.log(2);
                var tmp = '';
                var allDepo = req.body.depo ? parseFloat(req.body.depo): 0;
                if (req.body.curr == 1){
                  allDepo <= resResi[0].residual ? tmp = 1 : tmp = 0;
                  balance = resResi[0].residual - allDepo;
                }
                else {
                  allDepo <= resResi[0].resiUsd ? tmp = 1 : tmp = 0;
                  balance = resResi[0].resiUsd - allDepo;
                }
            		compAlia = resResi[0].compAlia;
            		compName = resResi[0].compName;                
                if(tmp){
                	console.log(3);
                  enquModel.newEnqu(req.body.userName, req.body.serv,
                    req.body.depaPort ? req.body.depaPort : 0, req.body.destPort ? req.body.destPort : 0,
                    req.body.carrs ? req.body.carrs : '[]', req.body.tranship ? req.body.tranship : 0,
                    req.body.compDate ? req.body.compDate : null, req.body.expiDate ? req.body.expiDate : null,
                    req.body.GP20 ? req.body.GP20 : 0, req.body.GP20Wate ? req.body.GP20Wate : 0,
                    req.body.GP40 ? req.body.GP40 : 0, req.body.NOR40 ? req.body.NOR40 : 0,
                    req.body.HQ40 ? req.body.HQ40 : 0, req.body.HQ45 ? req.body.HQ45 : 0,
                    req.body.RF20 ? req.body.RF20 : 0, req.body.RF20Wate ? req.body.RF20Wate : 0,
                    req.body.RF40 ? req.body.RF40 : 0, req.body.RF40Wate ? req.body.RF40Wate : 0,
                    req.body.itemName ? req.body.itemName : '', req.body.shpr ? req.body.shpr : '',
                    req.body.bulk ? req.body.bulk : 0, req.body.wate ? req.body.wate : 0,
                    req.body.recr ? req.body.recr : '', req.body.packType ? req.body.packType : 0,
                    req.body.temp ? req.body.temp : 0, req.body.enquMemo ? req.body.enquMemo : '',
                    req.body.sendTo ? req.body.sendTo : '[]', req.body.ccto ? req.body.ccto : '[]',
                    req.body.match ? req.body.match : 0, req.body.mngr ? req.body.mngr : 0,
                    req.body.FR20 ? req.body.FR20 : 0, req.body.FR20Wate ? req.body.FR20Wate : 0,
                    req.body.FR40 ? req.body.FR40 : 0, req.body.FR40Wate ? req.body.FR40Wate : 0,
                    req.body.leng ? req.body.leng : 0, req.body.widt ? req.body.widt : 0,
                    req.body.high ? req.body.high : 0, req.body.item,
                    req.body.clas ? req.body.clas : '', req.body.unno ? req.body.unno : '',
                    req.body.imo ? req.body.imo : '',
                    req.body.isGuar, req.body.depo, req.body.curr, req.body.reqPref,
                    req.body.resPref, req.body.cabServ, balance, compAlia, compName, function (err, enqu) {
                      if (err) {
                        res.end('{"err":true,"errMsg":"新建询盘失败。"}');
                      } else {
                        perscoreModel.getperscorebyType('GEN', function(err, resultscore) {
                          if (resultscore.length) {
                            score = resultscore[0].score;
                            perscoreModel.newperscore(req.body.user, 'GEN', enqu.insertId, '询盘新增', function(err, newresult) {
                              if (!err) {
                                res.end('{"err":false,"errMsg":"","enqu":' + enqu.insertId + ',"score":'+score+'}');
                              } else {
                                res.end('{"err":false,"errMsg":"","enqu":' + enqu.insertId + ',"score":0}');
                              }
                            });
                          } else {
                            res.end('{"err":false,"errMsg":"","enqu":' + enqu.insertId + ',"score":0}');
                          }
                        });
                      }
                    });
                }
                else{
                  res.end('{\"err\":true,\"errMsg\":\"余额不足。\"}');
                }
              })
            } else {
            	console.log(4);
              enquModel.newEnqu(req.body.userName, req.body.serv,
                req.body.depaPort ? req.body.depaPort : 0, req.body.destPort ? req.body.destPort : 0,
                req.body.carrs ? req.body.carrs : '[]', req.body.tranship ? req.body.tranship : 0,
                req.body.compDate ? req.body.compDate : null, req.body.expiDate ? req.body.expiDate : null,
                req.body.GP20 ? req.body.GP20 : 0, req.body.GP20Wate ? req.body.GP20Wate : 0,
                req.body.GP40 ? req.body.GP40 : 0, req.body.NOR40 ? req.body.NOR40 : 0,
                req.body.HQ40 ? req.body.HQ40 : 0, req.body.HQ45 ? req.body.HQ45 : 0,
                req.body.RF20 ? req.body.RF20 : 0, req.body.RF20Wate ? req.body.RF20Wate : 0,
                req.body.RF40 ? req.body.RF40 : 0, req.body.RF40Wate ? req.body.RF40Wate : 0,
                req.body.itemName ? req.body.itemName : '', req.body.shpr ? req.body.shpr : '',
                req.body.bulk ? req.body.bulk : 0, req.body.wate ? req.body.wate : 0,
                req.body.recr ? req.body.recr : '', req.body.packType ? req.body.packType : 0,
                req.body.temp ? req.body.temp : 0, req.body.enquMemo ? req.body.enquMemo : '',
                req.body.sendTo ? req.body.sendTo : '[]', req.body.ccto ? req.body.ccto : '[]',
                req.body.match ? req.body.match : 0, req.body.mngr ? req.body.mngr : 0,
                req.body.FR20 ? req.body.FR20 : 0, req.body.FR20Wate ? req.body.FR20Wate : 0,
                req.body.FR40 ? req.body.FR40 : 0, req.body.FR40Wate ? req.body.FR40Wate : 0,
                req.body.leng ? req.body.leng : 0, req.body.widt ? req.body.widt : 0,
                req.body.high ? req.body.high : 0, req.body.item,
                req.body.clas ? req.body.clas : '', req.body.unno ? req.body.unno : '',
                req.body.imo ? req.body.imo : '',
                req.body.isGuar, req.body.depo, req.body.curr, req.body.reqPref,
                req.body.resPref, req.body.cabServ, 0, compAlia, compName, function (err, enqu) {
                  if (err) {
                    res.end('{"err":true,"errMsg":"新建询盘失败。"}');
                  } else {
                    perscoreModel.getperscorebyType('EN', function(err, resultscore) {
                      if (resultscore.length) {
                        score = resultscore[0].score;
                        perscoreModel.newperscore(req.body.user, 'EN', enqu.insertId, '询盘新增', function(err, newresult) {
                          if (!err) {
                            res.end('{"err":false,"errMsg":"","enqu":' + enqu.insertId + ',"score":'+score+'}');
                          } else {
                            res.end('{"err":false,"errMsg":"","enqu":' + enqu.insertId + ',"score":0}');
                          }
                        });
                      } else {
                        res.end('{"err":false,"errMsg":"","enqu":' + enqu.insertId + ',"score":0}');
                      }
                    });
                  }
                });
            }

          } else {
            res.end('{"err":true,"errMsg":"禁止询盘，请联系客服。"}');
          }
        });
      }
      else {
        res.end('{"err":true,"errMsg":"登录失效。"}');
      }
    });
  });

  router.put('/:enqu/', function (req, res) {
    var file;
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function (result) {
      if (result) {
        if (req.files && req.files.fileName) {
          file = path.join(__dirname, '../../../public/enqu/') + req.params.enqu + path.extname(req.files.fileName.name);
          fs.rename(req.files.fileName.path, file, function (err) {
            file = '/enqu/' + req.params.enqu + path.extname(req.files.fileName.name);
            enquModel.uploadFile(req.params.enqu, file, function (err, result) {
              if (result.affectedRows) {
                res.end('{"err":false,"errMsg":"","enqu":' + req.params.enqu + '}');
              } else {
                res.end('{"err":true,"errMsg":"上传文件失败。"}');
              }
            });
          });
        } else {
          if (req.body.enquStat == '40') {
            enquModel.shutout(req.params.enqu, function (err) {
              if (err) {
                res.end('{"err":true,"errMsg":"操作询盘失败。"}');
              } else {
                res.end('{"err":false,"errMsg":"","enqu":' + req.params.enqu + '}');
              }
            });
          } else {
          	console.log(1);
            enquModel.editState(req.params.enqu, req.body.enquStat, function (err, result) {
            	console.log('err='+err);
              if (!err) {
                res.end('{"err":false,"errMsg":"","enqu":' + req.params.enqu + '}');
              } else {
                res.end('{"err":true,"errMsg":"操作询盘失败。"}');
              }
            });
          }
        }
      } else {
        res.end('{"err":true,"errMsg":"登录失效。"}');
      }
    });
  });

  router.get('/', function (req, res) {
    var c, p;
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function (result) {
      if (result) {
	      if (req.query.rowCount) {
	        c = parseInt(req.query.rowCount);
	      } else {
	        c = 0;
	      }
	      if (req.query.pageIndex) {
	        p = parseInt(req.query.pageIndex);
	      } else {
	        p = 1;
	      }
	      if(req.query.unread){
	        enquModel.getEnquUnread(req.query.userName, function(err, result) {
	          if (!err) {
	            res.end('{"err":false,"errMsg":"","unreadCount":' + result[0].unreadCount + '}');
	          }
	          else {
	            res.end('{"err":true,"errMsg":"操作异常。"}');
	          }
	        });
	      }
	      else {
	        enquModel.getEnqusCount(req.query.userName, req.query.serv, req.query.enquer, req.query.depaPort,
	          req.query.destPort, req.query.enquTimeFrom, req.query.enquTimeTo, req.query.enquStat,
	          (req.query.unreadOnly === 'true') || (req.query.unreadOnly === '1'), function(err, resultCount) {
	          if (!err) {
	            enquModel.getEnqus(c, p, req.query.userName, req.query.serv, req.query.enquer, req.query.depaPort,
	              req.query.destPort, req.query.enquTimeFrom, req.query.enquTimeTo, req.query.enquStat,
	              (req.query.unreadOnly === 'true') || (req.query.unreadOnly === '1'),
	              function (err, result) {
	                res.end('{"err":false,"errMsg":"","totalRows":'+resultCount[0].totalRows+',"rowCount":' + result.length + ',"rows":' +
	                  JSON.stringify(result) + '}');
	              });
	          }
	          else {
	            res.end('{"err":true,"errMsg":"操作异常。"}');
	          }
	        });
	      }
      } else {
        res.end('{"err":true,"errMsg":"登录失效。"}');
      }
    });
  });

  router.get('/:enqu/', function (req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function (result) {
      if (result) {
        enquModel.getEnqu(req.params.enqu, function (err, result) {
          if (result.length) {
            res.end('{"err":false,"errMsg":"","enqu":' + JSON.stringify(result[0]) + '}');
            enquModel.read(req.query.userName, req.params.enqu);
          } else {
            res.end('{"err":true,"errMsg":"该询盘不存在。"}');
          }
        });
      } else {
        res.end('{"err":true,"errMsg":"登录失效。"}');
      }
    });
  });
};